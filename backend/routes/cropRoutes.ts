import { Router } from 'express';
import { CROPS_CATALOG } from '../data/cropsData.ts';

const router = Router();

router.get('/', (req, res) => {
  const q = typeof req.query.q === 'string' ? req.query.q.trim().toLowerCase() : '';
  const category = typeof req.query.category === 'string' ? req.query.category.trim() : '';
  const season = typeof req.query.season === 'string' ? req.query.season.trim() : '';

  let list = CROPS_CATALOG;
  if (q) {
    list = list.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        Object.values(c.localNames).some((ln) => ln.toLowerCase().includes(q)) ||
        c.category.toLowerCase().includes(q)
    );
  }
  if (category && category !== 'All') {
    list = list.filter((c) => c.category === category);
  }
  if (season && season !== 'All') {
    list = list.filter((c) => c.season === season);
  }

  res.json({ crops: list });
});

router.get('/:id', (req, res) => {
  const crop = CROPS_CATALOG.find(
    (c) => c.id.toLowerCase() === req.params.id.toLowerCase()
  );
  if (!crop) {
    res.status(404).json({ error: 'Crop not found.' });
    return;
  }
  res.json({ crop });
});

export default router;
