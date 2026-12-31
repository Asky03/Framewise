
# FRAMEWISE

### The Art of Seeing.

An open-source interactive photography laboratory
exploring light, optics, camera systems and visual
storytelling through hands-on experiments.

## Project vision

FRAMEWISE aims to bridge the gap between photography
theory and practical experience.

Instead of only reading about camera settings, users
can experiment with optical parameters and observe
how those decisions influence an image.

## Current features

- Interactive depth-of-field laboratory
- Adjustable aperture and focal length
- Focus distance controls
- Camera sensor reference profiles
- Photography learning presets
- Responsive interface
- Photography history and learning sections
- Optical motion-design experiments

## Development roadmap

- [x] Initial project foundation
- [x] Depth-of-field prototype
- [x] Monochrome design foundation
- [ ] Cinematic motion design
- [ ] Improved optical simulation engine
- [ ] Exposure triangle laboratory
- [ ] Focal length and perspective laboratory
- [ ] Camera and lens equipment explorer
- [ ] EXIF metadata analysis
- [ ] Photography recommendations
- [ ] Accessibility and performance validation
- [ ] Public MVP release

## Technology stack

| Layer | Technology |
| --- | --- |
| Framework | Next.js |
| Language | TypeScript |
| UI | React and CSS |
| Graphics | Three.js |
| 3D integration | React Three Fiber |
| 3D utilities | Drei |
| CI/CD | GitHub Actions |
| Security | CodeQL and npm audit |

## Getting started

### Prerequisites

- Node.js 22 LTS recommended
- npm
- Git

### Installation

    git clone https://github.com/Asky03/Framewise.git
    cd Framewise
    npm ci
    npm run dev

Open http://localhost:3000.

## Quality checks

    npm run lint
    npm run typecheck
    npm run build
    npm run security

Run all code quality checks:

    npm run check

## Project structure

    app/          Application routes
    components/   Reusable interface components
    styles/       Design system and visual styles
    types/        TypeScript declarations
    docs/         Project documentation
    .github/      Automation and contribution workflows

## Simulation accuracy

FRAMEWISE is an educational platform.

Current simulations are approximations and should not
be treated as calibrated optical measurements or
guarantees of real-world camera performance.


## Contributing

Contributions are welcome.

Please read CONTRIBUTING.md before opening a pull request.

## Security

Please refer to SECURITY.md for responsible vulnerability
reporting.

## License

See the LICENSE file for licensing terms.

Third-party photography assets, camera references and
trademarks remain subject to their respective rights.

FRAMEWISE is an independent project and is not affiliated
with camera manufacturers.

## Author

Developed by Asky03 and open-source contributors.

Built for curious photographers, designers and developers.
 