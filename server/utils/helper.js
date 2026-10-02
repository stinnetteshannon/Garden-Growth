import { compareSync, genSaltSync, hashSync } from 'bcrypt';

export function hashPassword(password) {
    const salt = genSaltSync(); 
    const hashedPassword = hashSync(password, salt);
    return hashedPassword;
}

export function comparePassword(defaultPassword, hashedPassword) {
    return compareSync(defaultPassword, hashedPassword);
}