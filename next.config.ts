import type { NextConfig } from "next";

const config: NextConfig = {
  logging: { serverFunctions: false }, // would print the passwords typed at the login, while developing
};
export default config;
