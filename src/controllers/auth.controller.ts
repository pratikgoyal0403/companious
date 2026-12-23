import type { FastifyReply, FastifyRequest } from "fastify";
import AppError from "../Error/appError.js";
import { compare, hash } from "bcrypt";
import { ObjectId } from "@fastify/mongodb";
import type { IEnvVars } from "../types/interfaces.js";

export const login = async (request: FastifyRequest, reply: FastifyReply) => {
  const Users = request.server.mongo.db?.collection("users");

  const env = request.server.getEnvs<IEnvVars>();

  try {
    const { email, password } = request.body as {
      email: string;
      password: string;
    };
    const user = await Users?.findOne({ email });

    if (!user) {
      // throw some error here
      throw new AppError("user not found", 400);
    }

    const passwordMatched = await compare(password, user.password);
    if (!passwordMatched) throw new AppError("invalid password", 400);

    // user matched now generate accesstoken and refreshed token

    const accessToken = request.server.jwt.sign(
      { id: user._id, email: user.email },
      { expiresIn: env.ACCESS_TOKEN_EXPIRY },
    );
    const refreshToken = request.server.jwt.sign(
      { id: user._id, email: user.email },
      { expiresIn: env.REFRESH_TOKEN_EXPIRY },
    );

    reply
      .code(200)
      .setCookie("companious_access", accessToken)
      .setCookie("companious_refresh", refreshToken)
      .send({ success: true, message: "user found", data: user });
  } catch (error) {
    console.log("error", error);
    throw error;
  }
};

export const signup = async (request: FastifyRequest, reply: FastifyReply) => {
  const Users = request.server.mongo.db?.collection("users");
  try {
    const { email, fullname, password, comparePassword } = request.body as {
      email: string;
      fullname: string;
      password: string;
      comparePassword: string;
    };
    const exists = await Users?.findOne({ email });
    if (exists) throw new AppError("User already exists", 400);
    if (password !== comparePassword)
      throw new AppError("passwords are not equal", 400);
    const passwordHashed = await hash(password, 12);

    const user = await Users?.insertOne({
      email,
      fullname,
      password: passwordHashed,
    });

    reply.code(201).send({
      success: true,
      message: "user created successfully Please login",
      data: user,
    });
  } catch (error) {
    throw error;
  }
};

export const userDetail = async (
  request: FastifyRequest,
  reply: FastifyReply,
) => {
  try {
    console.log("user is seaching for himself ", request.user);
    reply.send({ message: "user detail issued" });
  } catch (error) {
    throw error;
  }
};

export const revokeAccessToken = async (
  request: FastifyRequest,
  reply: FastifyReply,
) => {
  const Users = request.server.mongo.db?.collection("users");
  const env = request.server.getEnvs<IEnvVars>();
  try {
    const user = await Users?.findOne({
      _id: new ObjectId((request.user as any).id),
    });
    if (!user) throw new AppError("Invalid user", 400);
    const accessToken = request.server.jwt.sign(
      { id: user._id, email: user.email },
      { expiresIn: env.ACCESS_TOKEN_EXPIRY },
    );
    reply
      .code(200)
      .setCookie("companious_access", accessToken)
      .send({ success: true, message: "token revoked" });
  } catch (error) {
    console.log(error);
    throw error;
  }
};
