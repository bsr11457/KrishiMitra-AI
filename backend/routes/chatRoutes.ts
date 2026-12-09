import crypto from 'crypto';
import { Router } from 'express';
import { dbRepo } from '../config/db.ts';
import { optionalAuth, requireAuth, type AuthenticatedRequest } from '../middleware/auth.ts';
import { chatWithKrishiBot } from '../services/geminiService.ts';
import type { ChatMessageItem, LanguageCode } from '../../src/types/index.ts';

const router = Router();
const VALID_LANGS: LanguageCode[] = ['en', 'hi', 'te', 'kn'];

router.post('/', optionalAuth, async (req: AuthenticatedRequest, res) => {
  try {
    const { message, language = 'en', guestHistory = [] } = req.body ?? {};
    if (!message || typeof message !== 'string' || message.trim().length === 0) {
      res.status(400).json({ error: 'Please type or speak a farming question.' });
      return;
    }
    if (message.trim().length > 1200) {
      res.status(400).json({ error: 'Question is too long. Please keep it under 1,200 characters.' });
      return;
    }

    const lang: LanguageCode = VALID_LANGS.includes(language) ? language : 'en';
    let history: ChatMessageItem[] = [];
    let farmerContext:
      | {
          name?: string;
          state?: string;
          district?: string;
          village?: string;
          selectedCrops?: string[];
        }
      | undefined;

    if (req.auth?.userId) {
      const [user, savedHistory] = await Promise.all([
        dbRepo.findUserById(req.auth.userId),
        dbRepo.getChatHistory(req.auth.userId),
      ]);
      history = savedHistory;
      if (user) {
        farmerContext = {
          name: user.name,
          state: user.state,
          district: user.district,
          village: user.village,
          selectedCrops: user.selectedCrops,
        };
      }
    } else if (Array.isArray(guestHistory)) {
      history = guestHistory
        .filter(
          (m): m is ChatMessageItem =>
            m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string'
        )
        .slice(-8);
    }

    const replyText = await chatWithKrishiBot({
      message: message.trim(),
      history,
      language: lang,
      farmerContext,
    });

    const userMsg: ChatMessageItem = {
      id: `msg_${crypto.randomUUID()}`,
      role: 'user',
      content: message.trim(),
      language: lang,
      createdAt: new Date().toISOString(),
    };

    const botMsg: ChatMessageItem = {
      id: `msg_${crypto.randomUUID()}`,
      role: 'assistant',
      content: replyText,
      language: lang,
      createdAt: new Date().toISOString(),
    };

    if (req.auth?.userId) {
      await dbRepo.appendChatMessages(req.auth.userId, [userMsg, botMsg]);
    }

    res.json({ userMessage: userMsg, assistantMessage: botMsg, persisted: Boolean(req.auth?.userId) });
  } catch (err) {
    console.error('[Chat] KrishiBot error:', err);
    res.status(502).json({
      error: err instanceof Error ? err.message : 'KrishiBot could not respond right now. Please try again.',
    });
  }
});

router.get('/history', requireAuth, async (req: AuthenticatedRequest, res) => {
  try {
    const messages = await dbRepo.getChatHistory(req.auth!.userId);
    res.json({ messages });
  } catch (err) {
    console.error('[Chat] Load history error:', err);
    res.status(500).json({ error: 'Unable to load chat history.' });
  }
});

router.delete('/history', requireAuth, async (req: AuthenticatedRequest, res) => {
  try {
    await dbRepo.clearChatHistory(req.auth!.userId);
    res.json({ cleared: true });
  } catch (err) {
    console.error('[Chat] Clear history error:', err);
    res.status(500).json({ error: 'Unable to clear chat history.' });
  }
});

export default router;
