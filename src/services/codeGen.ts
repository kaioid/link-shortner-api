import { v4 as uuidv4 } from 'uuid';

// Gera um código curto a partir do uuid (primeiros 8 caracteres sem hífens)
export function generateCode() {
  return uuidv4().replace(/-/g, '').slice(0, 8);
}
