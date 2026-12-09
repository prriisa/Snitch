import "dotenv/config"

const config = {
    port : process.env.PORT,
    mongoUri : process.env.MONGO_URI,
    accessTokenJwt : process.env.ACCESS_JWT,
    refreshTokenJwt : process.env.REFRESH_JWT,
    imagekitPrivateKey : process.env.IMAGEKIT_PRIVATE_KEY,
    googleClientId : process.env.GOOGLE_CLIENT_ID,
    googleClientSecret : process.env.GOOGLE_CLIENT_SECRET,
    googleCallbackUrl : process.env.GOOGLE_CALLBACK_URL
}

export default config