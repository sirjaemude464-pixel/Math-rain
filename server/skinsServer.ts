import http from 'node:http';

const skins = [
  { id: 'garden', name: 'Garden', category: 'nature', mine: '🐛', flag: '🌸' },
  { id: 'forest', name: 'Forest', category: 'nature', mine: '🍄', flag: '🌲' },
  { id: 'rocket', name: 'Rocket', category: 'space', mine: '☄️', flag: '🚀' },
  { id: 'aliens', name: 'Aliens', category: 'space', mine: '👾', flag: '🛸' },
];
const delay = Number(process.env.MOCK_DELAY_MS ?? 0);
const failing = process.env.MOCK_FAIL === '1';

http
  .createServer((req, res) => {
    const category = new URL(req.url ?? '/', 'http://x').searchParams.get(
      'category',
    );
    res.setHeader('Access-Control-Allow-Origin', '*');
    setTimeout(() => {
      res.statusCode = failing ? 500 : 200;
      res.end(
        JSON.stringify(
          failing
            ? {}
            : skins.filter((s) => !category || s.category === category),
        ),
      );
    }, delay);
  })
  .listen(Number(process.env.PORT ?? 4000));
