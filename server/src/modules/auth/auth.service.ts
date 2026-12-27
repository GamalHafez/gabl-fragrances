import type { JwtPayload } from "jsonwebtoken";
import type {
  LoginInput,
  SignUpInput,
} from "@/shared/schemas/auth.validators.js";
import { prisma } from "@/config/db.js";
import { AppError } from "@/utils/response.js";
import bcryptjs from "bcryptjs";
import {
  generateAccessToken,
  generateRefreshToken,
  getTokenExpiresAt,
  hashToken,
  verifyRefreshToken,
} from "@/utils/tokens.js";
import type { User } from "@/shared/types/user.js";
import { authConfig } from "@/config/auth.js";
import type { Prisma } from "@/generated/prisma/client.js";

type SignUpAddress = Pick<
  SignUpInput,
  "address" | "city" | "governorate" | "country" | "postalCode" | "locationUrl"
>;

const SALT_ROUNDS = 12;

const userDetailsSelect = {
  id: true,
  name: true,
  email: true,
  password: true,
  role: { select: { id: true, name: true } },
  createdAt: true,
  updatedAt: true,
} satisfies Prisma.UserSelect;

export const authService = {
  async signUp(data: SignUpInput) {
    const {
      name,
      email,
      password,
      address,
      city,
      governorate,
      country,
      postalCode,
      locationUrl,
    } = data;

    const existingUser = await this.findUserId({ email });
    if (existingUser) {
      throw new AppError(409, "User already exists with this email");
    }

    // Hash the password
    const hashedPassword = await bcryptjs.hash(password, SALT_ROUNDS);

    const user = await this.createUser(name, email, hashedPassword, {
      address,
      city,
      governorate,
      country,
      postalCode,
      locationUrl,
    });

    const { accessToken, refreshToken } = this.generateTokens(user);
    const tokenHash = hashToken(refreshToken);
    await this.createRefreshToken(tokenHash, user.id);

    return {
      user,
      accessToken,
      refreshToken,
    };
  },

  async createUser(
    name: string,
    email: string,
    hashedPassword: string,
    addressData: SignUpAddress,
  ) {
    return await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        role: {
          connect: {
            name: "CUSTOMER",
          },
        },
        addresses: {
          create: {
            address: addressData.address,
            city: addressData.city,
            governorate: addressData.governorate,
            country: addressData.country,
            postalCode: addressData.postalCode || null, // "" -> null
            locationUrl: addressData.locationUrl,
            isDefault: true,
          },
        },
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: {
          select: {
            id: true,
            name: true,
          },
        },
        createdAt: true,
        updatedAt: true,
      },
    });
  },

  async findUserWithDetails(searchBy: Prisma.UserWhereUniqueInput) {
    return prisma.user.findUnique({
      where: searchBy,
      select: userDetailsSelect,
    });
  },

  async findUserId(searchBy: Prisma.UserWhereUniqueInput) {
    return prisma.user.findUnique({ where: searchBy, select: { id: true } });
  },

  async login(data: LoginInput) {
    const { email, password: userPassword } = data;

    const user = await this.findUserWithDetails({ email });

    if (!user) {
      throw new AppError(401, "Invalid email or password");
    }

    const isMatch = await bcryptjs.compare(userPassword, user.password);

    if (!isMatch) {
      throw new AppError(401, "Invalid email or password");
    }

    const { password: _password, ...safeUser } = user;

    const { accessToken, refreshToken } = this.generateTokens(safeUser);
    const tokenHash = hashToken(refreshToken);
    await this.createRefreshToken(tokenHash, safeUser.id);

    return {
      user: safeUser,
      accessToken,
      refreshToken,
    };
  },

  async checkEmailExists(email: string): Promise<boolean> {
    const user = await this.findUserId({ email });
    return Boolean(user);
  },

  generateTokens(user: User) {
    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);

    return {
      accessToken,
      refreshToken,
    };
  },

  async createRefreshToken(tokenHash: string, userId: string) {
    return await prisma.refreshToken.create({
      data: {
        tokenHash,
        userId,
        expiresAt: getTokenExpiresAt(authConfig.refreshTokenExpiresIn),
      },
    });
  },

  verifyAndValidateRefreshToken(refreshToken: string): JwtPayload {
    let payload: JwtPayload;

    try {
      payload = verifyRefreshToken(refreshToken) as JwtPayload;
    } catch {
      throw new AppError(401, "Invalid or expired refresh token");
    }

    if (!payload.sub || typeof payload.sub !== "string") {
      throw new AppError(401, "Invalid refresh token");
    }

    return payload;
  },

  async findStoredToken(tokenHash: string) {
    return await prisma.refreshToken.findUnique({
      where: {
        tokenHash,
      },
    });
  },

  async refresh(refreshToken: string) {
    const payload = this.verifyAndValidateRefreshToken(refreshToken);

    const tokenHash = hashToken(refreshToken);

    const storedToken = await this.findStoredToken(tokenHash);

    if (!storedToken) {
      throw new AppError(401, "Invalid refresh token");
    }

    if (storedToken.revokedAt) {
      throw new AppError(401, "Refresh token has been revoked");
    }

    if (storedToken.expiresAt <= new Date()) {
      throw new AppError(401, "Refresh token has expired");
    }

    if (storedToken.userId !== payload.sub) {
      throw new AppError(401, "Invalid refresh token");
    }

    const user = await this.findUserWithDetails({ id: payload.sub });

    if (!user) {
      throw new AppError(401, "User not Found");
    }

    const { password: _password, ...safeUser } = user;

    const { accessToken, refreshToken: newRefreshToken } =
      this.generateTokens(safeUser);

    // Rotate refresh token
    await prisma.$transaction(async (tx) => {
      const { count } = await tx.refreshToken.updateMany({
        where: { id: storedToken.id, revokedAt: null },
        data: { revokedAt: new Date() },
      });

      if (count === 0) {
        throw new AppError(401, "Refresh token has been revoked");
      }

      await tx.refreshToken.create({
        data: {
          tokenHash: hashToken(newRefreshToken),
          userId: safeUser.id,
          expiresAt: getTokenExpiresAt(authConfig.refreshTokenExpiresIn),
        },
      });
    });

    return {
      user: safeUser,
      accessToken,
      refreshToken: newRefreshToken,
    };
  },

  async logout(refreshToken: string) {
    this.verifyAndValidateRefreshToken(refreshToken);

    const tokenHash = hashToken(refreshToken);

    const storedToken = await this.findStoredToken(tokenHash);

    if (!storedToken) {
      throw new AppError(401, "Invalid refresh token");
    }

    if (storedToken.revokedAt) {
      throw new AppError(401, "Refresh token has already been revoked");
    }

    await prisma.refreshToken.update({
      where: { id: storedToken.id },
      data: { revokedAt: new Date() },
    });
  },
};
