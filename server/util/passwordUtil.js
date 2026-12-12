import bcrypt from 'bcrypt';

const saltRounds = 14;


//Sign up:
export async function hashPassword(plaintextPassword) {
    return await bcrypt.hash(plaintextPassword, saltRounds);
}

//sign in:
export async function comparePassword(plaintextPassword, hashedPassword) {
    return await bcrypt.compare(plaintextPassword, hashedPassword);
}
    