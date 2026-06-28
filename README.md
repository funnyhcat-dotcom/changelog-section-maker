# changelog-section-maker

Generate a clean changelog section from commit messages.

This tiny zero-dependency CLI turns Conventional Commit subjects into a Keep a Changelog-style release section you can paste into `CHANGELOG.md` or GitHub Releases.

## Quick start

```bash
npx changelog-section-maker --file commits.txt --version 1.3.0
```

```bash
# read commits from git
npx changelog-section-maker --git-range v1.2.0..HEAD --version 1.3.0

# insert into CHANGELOG.md
npx changelog-section-maker --file commits.txt --version 1.3.0 --write CHANGELOG.md

# JSON summary for automation
npx changelog-section-maker --file commits.txt --format json
```

## Groups

- Breaking Changes
- Added
- Fixed
- Changed
- Documentation
- Maintenance
- Other

## License

MIT
