
import Link, { ILink } from '../models/Link';
import { generateCode } from '../services/codeGen';

export async function createShortLink(longUrl: string, customCode?: string, opts: Partial<ILink> = {}) {
  let code = customCode || generateCode();

  // If custom code provided, ensure unique
  if (customCode) {
    const exists = await Link.findOne({ code }).exec();
    if (exists) throw new Error('Custom code already in use');
  } else {
    // auto-generate but check collision in loop
    let tries = 0;
    while (await Link.exists({ code })) {
      code = generateCode();
      tries++;
      if (tries > 5) throw new Error('Unable to generate unique code, try again');
    }
  }

  const link = new Link({
    longUrl,
    code,
    createdAt: new Date(),
    ...opts
  });
  await link.save();
  return link;
}

export async function findByCode(code: string) {
  return Link.findOne({ code }).exec();
}

export async function incrementClickCount(linkId: string) {
  return Link.findByIdAndUpdate(linkId, { $inc: { clickCount: 1 } }).exec();
}
