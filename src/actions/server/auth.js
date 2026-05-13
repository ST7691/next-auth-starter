"use server";

import bcrypt from "bcryptjs";
import { dbConnect } from "@/lib/dbConnect";

export const postUser = async (payload) => {
  console.log(payload);

  // connect collection
  const userCollection = await dbConnect("users");

  // check existing user
  const isExist = await userCollection.findOne({
    email: payload.email,
  });

  if (isExist) {
    return {
      success: false,
      message: "User already exists",
    };
  }

  // hash password
  const hashPassword = await bcrypt.hash(payload.password, 10);

  // create user object
  const newUser = {
    ...payload,
    password: hashPassword,
    role: "user",
    img: payload.image || "",
    createdAt: new Date().toISOString(),
  };
//   console.log(newUser);
  // save user
    const result = await userCollection.insertOne(newUser);
if(result.acknowledged){
  return {
    success: true,
    message:`user created with ${result.insertedId.toString()}`
  };
} else {
     return {
       success: false,
       message: `somthing went wrong .try again`,
     };
};
};
