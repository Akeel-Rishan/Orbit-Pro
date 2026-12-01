const path = require('node:path');

const sourceRoot = path.resolve(__dirname, '../../src');
const frameworkPackage =
  /^(?:@react-native(?:-[^/]+)?\/|@react-navigation\/|@reduxjs\/|react-native(?:[-/]|$)|(?:react|react-dom|react-redux|redux|redux-thunk)(?:\/|$))/;

function sourceParts(filename) {
  return path.relative(sourceRoot, filename).split(path.sep);
}

function entryName(file = '') {
  return file
    .replace(/\.(?:[cm]?[jt]sx?)$/, '')
    .replace(/\.(?:android|ios|native)$/, '');
}

function featureName(parts) {
  return parts[0] === 'features' ? parts[1] : undefined;
}

function isSharedContract(parts) {
  return parts[0] === 'shared' && entryName(parts[1]) === 'contracts';
}

function isDomain(parts) {
  const entry = entryName(parts[2]);
  return (
    isSharedContract(parts) ||
    (featureName(parts) && (entry === 'domain' || entry === 'contracts'))
  );
}

function isPublicContract(parts) {
  return (
    entryName(parts[2]) === 'contracts' &&
    (parts.length === 3 ||
      (parts.length === 4 && entryName(parts[3]) === 'index'))
  );
}

function isPublicFeatureEntry(parts) {
  return (
    parts.length === 2 ||
    (parts.length === 3 && entryName(parts[2]) === 'index') ||
    isPublicContract(parts)
  );
}

module.exports = {
  meta: {
    type: 'problem',
    schema: [],
    messages: {
      domainFramework: 'Domain and contract code cannot import "{{name}}".',
      domainLocal:
        'Domain code must use its own domain, shared contracts or a type-only public feature contract.',
      shared: 'Shared code cannot depend on product modules outside shared.',
      feature: 'Import feature "{{feature}}" through its public entry.',
    },
  },
  create(context) {
    const filename = context.getPhysicalFilename();
    const importer = sourceParts(filename);
    const ownFeature = featureName(importer);
    const domain = isDomain(importer);

    function check(specifier, typeOnly = false) {
      if (typeof specifier?.value !== 'string') {
        return;
      }

      const name = specifier.value.replace(/\\/g, '/');
      if (!/^\.{1,2}(?:\/|$)/.test(name) && !path.isAbsolute(name)) {
        if (domain && frameworkPackage.test(name)) {
          context.report({
            node: specifier,
            messageId: 'domainFramework',
            data: { name },
          });
        }
        return;
      }

      const target = sourceParts(path.resolve(path.dirname(filename), name));
      const feature = featureName(target);

      if (importer[0] === 'shared' && target[0] !== 'shared') {
        context.report({ node: specifier, messageId: 'shared' });
      } else if (
        domain &&
        !isSharedContract(target) &&
        !(ownFeature && feature === ownFeature && isDomain(target)) &&
        !(feature && typeOnly && isPublicContract(target))
      ) {
        context.report({ node: specifier, messageId: 'domainLocal' });
      } else if (
        feature &&
        feature !== ownFeature &&
        !isPublicFeatureEntry(target)
      ) {
        context.report({
          node: specifier,
          messageId: 'feature',
          data: { feature },
        });
      }
    }

    return {
      ImportDeclaration(node) {
        const typeOnly =
          node.importKind === 'type' ||
          (node.specifiers.length > 0 &&
            node.specifiers.every(
              specifier => specifier.importKind === 'type',
            ));
        check(node.source, typeOnly);
      },
      ExportNamedDeclaration(node) {
        check(node.source, node.exportKind === 'type');
      },
      ExportAllDeclaration(node) {
        check(node.source, node.exportKind === 'type');
      },
      ImportExpression(node) {
        check(node.source);
      },
      CallExpression(node) {
        const callee = node.callee;
        if (
          callee.type === 'Import' ||
          (callee.type === 'Identifier' && callee.name === 'require')
        ) {
          check(node.arguments[0]);
        }
      },
      TSImportEqualsDeclaration(node) {
        check(node.moduleReference.expression);
      },
      TSImportType(node) {
        const source = node.source ?? node.argument;
        check(source?.literal ?? source, true);
      },
    };
  },
};
