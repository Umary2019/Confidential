# Contributing to Business Center Management System

Thank you for considering contributing to this project! This document provides guidelines for contributing.

---

## 🤝 How to Contribute

### Reporting Bugs
1. Check if the bug has already been reported in Issues
2. Create a new issue with:
   - Clear title and description
   - Steps to reproduce
   - Expected vs actual behavior
   - Screenshots if applicable
   - Environment details (OS, Node version, etc.)

### Suggesting Features
1. Check existing feature requests
2. Create a new issue with:
   - Clear description of the feature
   - Use cases
   - Potential implementation approach
   - Mockups/examples if applicable

### Code Contributions

#### Setup Development Environment
```bash
# Fork the repository
# Clone your fork
git clone https://github.com/yourusername/business-center.git
cd business-center

# Add upstream remote
git remote add upstream https://github.com/original/business-center.git

# Install dependencies
cd backend && npm install
cd ../frontend && npm install
```

#### Create a Branch
```bash
# Create feature branch
git checkout -b feature/your-feature-name

# Or bug fix branch
git checkout -b fix/bug-description
```

#### Make Changes
1. Follow existing code style
2. Write clear, descriptive commit messages
3. Test your changes thoroughly
4. Update documentation if needed

#### Commit Guidelines
```bash
# Format: type(scope): description

# Examples:
git commit -m "feat(billing): add discount percentage calculation"
git commit -m "fix(auth): resolve token expiration issue"
git commit -m "docs(api): update authentication endpoints"
git commit -m "style(frontend): improve mobile responsiveness"
git commit -m "refactor(services): optimize database queries"
git commit -m "test(transactions): add unit tests"
```

**Types:**
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation changes
- `style`: Code style changes (formatting, etc.)
- `refactor`: Code refactoring
- `test`: Adding or updating tests
- `chore`: Maintenance tasks

#### Submit Pull Request
1. Push your branch to your fork
2. Create Pull Request to main repository
3. Fill out PR template
4. Link related issues
5. Wait for review

---

## 💻 Code Style Guidelines

### JavaScript/React
- Use ES6+ features
- Use functional components with hooks
- Follow existing naming conventions
- Add PropTypes or TypeScript types
- Keep components small and focused
- Use meaningful variable names

**Example:**
```javascript
// Good
const handleTransactionSubmit = async (data) => {
  try {
    await createTransaction(data);
    toast.success('Transaction created');
  } catch (error) {
    toast.error(error.message);
  }
};

// Avoid
const x = async (d) => {
  await create(d);
};
```

### Backend
- Use async/await over promises
- Handle all errors properly
- Add JSDoc comments for functions
- Validate input data
- Use meaningful HTTP status codes

**Example:**
```javascript
/**
 * @desc    Create new transaction
 * @route   POST /api/transactions
 * @access  Private
 */
exports.createTransaction = async (req, res, next) => {
  try {
    // Implementation
  } catch (error) {
    next(error);
  }
};
```

### CSS/Tailwind
- Use Tailwind utility classes
- Follow mobile-first approach
- Keep custom CSS minimal
- Use consistent spacing

---

## 🧪 Testing

### Backend Tests
```bash
cd backend
npm test
```

### Frontend Tests
```bash
cd frontend
npm test
```

### Manual Testing Checklist
- [ ] Authentication flow
- [ ] CRUD operations for all entities
- [ ] Billing calculations
- [ ] Report generation
- [ ] PDF/CSV exports
- [ ] Mobile responsiveness
- [ ] Browser compatibility

---

## 📝 Documentation

When adding new features:
1. Update relevant .md files
2. Add JSDoc comments
3. Update API documentation
4. Add usage examples
5. Update README if needed

---

## 🔍 Code Review Process

All submissions require review. We look for:
- Code quality and style
- Test coverage
- Documentation
- Performance implications
- Security considerations
- Backward compatibility

---

## 🌟 Recognition

Contributors will be:
- Listed in CONTRIBUTORS.md
- Mentioned in release notes
- Shown in GitHub contributors

---

## 📜 License

By contributing, you agree that your contributions will be licensed under the MIT License.

---

## ❓ Questions?

Feel free to:
- Open an issue for discussion
- Join our community chat
- Email the maintainers

---

**Thank you for contributing! 🎉**
