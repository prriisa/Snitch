import passport from "passport";
import { Strategy as GoogleStrategy } from "passport-google-oauth20"
import config from "./config.js";
import RegisterModel from "../model/auth.model.js";


passport.use(new GoogleStrategy(
    {
        clientID: config.googleClientId,
        clientSecret: config.googleClientSecret,
        callbackURL: config.googleCallbackUrl
    },

    async (_accessToken, _refreshToken, profile, done) => {
        try {
            const email = profile.emails?.[0]?.value
            const verified = profile.emails?.[0]?.verified

            if (!verified || !email) {
                return done(null, false)
            }

            let user = await RegisterModel.findOne({ googleId: profile.id })

            if (!user) {
                // check ki already hai ya nhi 
                user = await RegisterModel.findOne({ email })

                if (user) {
                    user.googleId = profile.id
                    await user.save()
                }
            }
            //create
            if (!user) {
                user = await RegisterModel.create({
                    name: profile.displayName,
                    email,
                    googleId: profile.id
                })
            }
             
            return done(null, user);
        } catch (err) {
            return done(err);
        }
    }


))


export default passport