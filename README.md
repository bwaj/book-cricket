# Book Cricket

A digital version of the classic book cricket game where players score runs by opening random pages of a book.

## How to Play

1. **Setup**: India (You) vs Australia (AI)
2. **Toss**: Coin flip decides who bats first
3. **Batting**: Click "Open Book" to reveal a random even page
4. **Scoring**:
   - Last digit 2, 4, 6 → Score those runs
   - Last digit 8 → Dot ball (no runs)
   - Last digit 0 → OUT (wicket falls)
5. **Innings**: Play until all 11 batsmen are out
6. **Winner**: Highest score wins!

## Development

### Install Dependencies
```bash
npm install
```

### Build
```bash
npm run build
```

### Test
```bash
npm test
npm run test:coverage
```

### Run Web App
```bash
cd web
npm install
npm run dev
```

## Project Structure

- `src/` - Core game logic (TypeScript)
- `web/` - React web interface
