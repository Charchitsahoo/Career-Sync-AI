// Gives or removes admin rights. Admins can manage job listings.
//   npm run admin -- person@example.com
//   npm run admin -- person@example.com --remove
import mongoose from 'mongoose';
import env from '../src/config/env.js';
import User from '../src/models/User.js';

const [email, option] = process.argv.slice(2);

async function setAdmin() {
  if (!email || (option && option !== '--remove')) {
    throw new Error('Usage: npm run admin -- person@example.com [--remove]');
  }
  const isAdmin = option !== '--remove';

  await mongoose.connect(env.mongoUri, { serverSelectionTimeoutMS: 8000 });
  const user = await User.findOneAndUpdate({ email: email.trim().toLowerCase() }, { $set: { isAdmin } });
  if (!user) throw new Error('No account has this email. Register in the app first.');
  console.log(isAdmin ? 'Done. This account is now an admin.' : 'Done. Admin rights removed.');
}

try {
  await setAdmin();
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
