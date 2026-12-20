import jwt from "jsonwebtoken";
import { readAuthToken } from "./authCookie.js";

export default (req, res, next) => {
    const token = readAuthToken(req);

    if (!token) {
        return res.status(401).json({
            message: 'Нет доступа'
        });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        req.userId = decoded._id;
        next();
    } catch (error) {
        // Expired or forged token
        return res.status(401).json({
            message: 'Нет доступа'
        });
    }
}
