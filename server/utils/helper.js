import { compareSync, genSaltSync, hashSync } from 'bcrypt';

// hashing password using bcrypt
export function hashPassword(password) {
    const salt = genSaltSync(); 
    const hashedPassword = hashSync(password, salt);
    return hashedPassword;
}

// compare password with bycrypt 
export function comparePassword(raw, hashedPassword) {
    return compareSync(raw, hashedPassword);
}