# create-fvtt-module

![NPM Version](https://img.shields.io/npm/v/create-fvtt-module) ![NPM Downloads](https://img.shields.io/npm/dt/create-fvtt-module)

A CLI scaffolding tool for creating Foundry VTT modules.

Requires Node.js 24 or newer, including for generated Vite projects.

## Usage

Run the latest version straight from npm:

```bash
bunx create-fvtt-module@latest
npm create fvtt-module@latest
```

Pass options after the package name (npm needs a `--` first):

```bash
bunx create-fvtt-module@latest "My Module" --auto-id --template vite
npm create fvtt-module@latest -- "My Module" --auto-id --template vite
```

### Global Installation

```bash
bun i -g create-fvtt-module@latest
npm i -g create-fvtt-module@latest
```

### Development Installation

For development purposes:

```bash
git clone https://github.com/MrVauxs/create-fvtt-module
cd create-fvtt-module
bun install
bun run dev
```
### Development

TypeScript is kept on 6.0.x because the latest `typescript-eslint` supports versions below 6.1.

```bash
# Install dependencies
bun install

# Run in development mode (requires Bun)
bun run dev

# Watch for TypeScript changes
bun run build:watch
```

## Scripts

- `bun run build` - Compile TypeScript to JavaScript
- `bun run build:watch` - Watch TypeScript files and rebuild on changes
- `bun run dev` - Run the CLI in development mode (requires Bun)
- `bun run prepublishOnly` - Automatically run before publishing

## System Support

Currently supports:
- **dnd5e** - Dungeons & Dragons 5th Edition
- **pf2e** - Pathfinder 2nd Edition

Additional systems can be added in `src/options.ts`.

## Resources

### Foundry VTT Documentation
- [dnd5e System Wiki](https://github.com/foundryvtt/dnd5e/wiki)
- [dnd5e Module Registration](https://github.com/foundryvtt/dnd5e/wiki/Module-Registration)
- [PF2e Wiki](https://github.com/foundryvtt/pf2e/wiki)

### Module Development
- [Foundry VTT Module Development](https://foundryvtt.com/article/modules/)

## License

MIT

## Contributing

Contributions are welcome! Please feel free to submit pull requests.

## Issues

Found a bug? Please open an issue on [GitHub](https://github.com/MrVauxs/create-fvtt-module/issues).
