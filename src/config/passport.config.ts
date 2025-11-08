import passport from "passport";
import { Strategy as JwtStrategy, ExtractJwt } from "passport-jwt";
import { UnauthorizedException } from "../utils/app-error";
import { Env } from "../config/env.config"; // ✅ Missing import
import { findByIdUserService } from "../services/user.service";


passport.use(
  new JwtStrategy(
    {
      jwtFromRequest: ExtractJwt.fromExtractors([
        (req) => {
          const token = req?.cookies?.accessToken;
          if (!token) throw new UnauthorizedException("Unauthorized access");
          return token;
        },
      ]),
      secretOrKey: Env.JWT_SECRET,
      audience: ["user"],
      algorithms: ["HS256"],
    },
    async ({ userId }, done) => {
      try {
        const user = userId ? await findByIdUserService(userId) : null;
        if (!user) return done(null, false);
        return done(null, user);
      } catch (error) {
        return done(error, false); // ✅ fixed wrong variable name "doesNotMatch"
      }
    }
  )
);

// ✅ Middleware export
export const passportAuthenticateJwt = passport.authenticate("jwt", {
  session: false,
});
