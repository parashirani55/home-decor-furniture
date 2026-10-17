// ==============================================================================
// Varina Furniture - Complete Database SQL Generator
// Generates a 100% self-contained SQL file with full DDL schema and live seed data
// (All 223 Genuine Products, Variants, Images, Categories, Roles, Users & Settings)
// Ready for 1-click import into phpMyAdmin on cPanel / MySQL.
// ==============================================================================

const fs = require('fs');
const path = require('path');

// Zero-dependency env loader
const envPaths = [
  path.resolve(__dirname, '../apps/backend/.env'),
  path.resolve(__dirname, '../.env'),
];
for (const envPath of envPaths) {
  if (fs.existsSync(envPath)) {
    const envContent = fs.readFileSync(envPath, 'utf8');
    for (const line of envContent.split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      const eqIdx = trimmed.indexOf('=');
      if (eqIdx > 0) {
        const key = trimmed.slice(0, eqIdx).trim();
        let val = trimmed.slice(eqIdx + 1).trim();
        if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
          val = val.slice(1, -1);
        }
        if (!process.env[key]) {
          process.env[key] = val;
        }
      }
    }
  }
}
if (!process.env.DATABASE_URL) {
  process.env.DATABASE_URL = 'mysql://root:@localhost:3306/varina_furniture';
}

const bcrypt = require('bcryptjs');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

function escapeSqlValue(val) {
  if (val === null || val === undefined) return 'NULL';
  if (typeof val === 'boolean') return val ? 1 : 0;
  if (typeof val === 'number') return isNaN(val) ? 'NULL' : val;
  if (val instanceof Date) {
    return `'${val.toISOString().slice(0, 23).replace('T', ' ')}'`;
  }
  // Clean String escaping
  const str = String(val)
    .replace(/\\/g, '\\\\')
    .replace(/'/g, "\\'")
    .replace(/\r/g, '\\r')
    .replace(/\n/g, '\\n')
    .replace(/\x00/g, '\\0');
  return `'${str}'`;
}

function generateInsertStatements(tableName, records, columns) {
  if (!records || records.length === 0) return '';

  let sql = `\n-- --------------------------------------------------------\n`;
  sql += `-- Data for table \`${tableName}\` (${records.length} records)\n`;
  sql += `-- --------------------------------------------------------\n`;

  const colList = columns.map(c => `\`${c}\``).join(', ');

  // Group into batches of 50 for efficient SQL import
  const batchSize = 50;
  for (let i = 0; i < records.length; i += batchSize) {
    const chunk = records.slice(i, i + batchSize);
    sql += `INSERT IGNORE INTO \`${tableName}\` (${colList}) VALUES\n`;
    const rows = chunk.map((r) => {
      const vals = columns.map((col) => escapeSqlValue(r[col]));
      return `  (${vals.join(', ')})`;
    });
    sql += rows.join(',\n') + ';\n';
  }

  return sql;
}

async function run() {
  console.log('🔄 Generating complete Varina Furniture SQL Database with full catalogue...');

  const schemaPath = path.resolve(__dirname, '../varina_database.sql');
  if (!fs.existsSync(schemaPath)) {
    throw new Error(`Schema file not found at: ${schemaPath}`);
  }
  let baseSchema = fs.readFileSync(schemaPath, 'utf8');

  // Strip any UTF-8 / UTF-16 Byte Order Mark (BOM) & normalize line breaks
  baseSchema = baseSchema
    .replace(/^\uFEFF/, '')
    .replace(/\uFEFF/g, '')
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .replace(/CREATE TABLE `/g, 'CREATE TABLE IF NOT EXISTS `');

  // Prefix database optimizations
  let fullSql = `-- ========================================================\n`;
  fullSql += `-- Varina Furniture Luxury E-Commerce Platform\n`;
  fullSql += `-- Complete Production Database Dump\n`;
  fullSql += `-- Generated: ${new Date().toISOString()}\n`;
  fullSql += `-- Compatible with: MySQL 5.7+, MySQL 8.0+, MariaDB 10.3+\n`;
  fullSql += `-- ========================================================\n\n`;
  fullSql += `SET FOREIGN_KEY_CHECKS = 0;\n`;
  fullSql += `SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";\n`;
  fullSql += `SET time_zone = "+00:00";\n\n`;

  fullSql += baseSchema.trim();
  fullSql += `\n\n-- ========================================================\n`;
  fullSql += `-- LIVE DATA DUMP (ROLES, USERS, CATALOGUE, IMAGERY & STOCK)\n`;
  fullSql += `-- ========================================================\n`;

  // 1. Roles
  const roles = await prisma.role.findMany({ orderBy: { name: 'asc' } });
  fullSql += generateInsertStatements('Role', roles, ['id', 'name', 'title', 'description', 'isSystem', 'createdAt', 'updatedAt']);
  console.log(`✓ Exported ${roles.length} Roles`);

  // 2. Permissions
  const permissions = await prisma.permission.findMany({ orderBy: { name: 'asc' } });
  if (permissions.length > 0) {
    fullSql += generateInsertStatements('Permission', permissions, ['id', 'name', 'module', 'action', 'description']);
    console.log(`✓ Exported ${permissions.length} Permissions`);
  }

  // 3. RolePermissions
  const rolePermissions = await prisma.rolePermission.findMany();
  if (rolePermissions.length > 0) {
    fullSql += generateInsertStatements('RolePermission', rolePermissions, ['id', 'roleId', 'permissionId']);
    console.log(`✓ Exported ${rolePermissions.length} RolePermissions`);
  }

  // 4. Users (ensure known passwords for admin and editor)
  const users = await prisma.user.findMany();
  const adminHash = await bcrypt.hash('Admin@123456', 10);
  const editorHash = await bcrypt.hash('Editor@123456', 10);
  for (const u of users) {
    if (u.email === 'admin@varinafurniture.in') {
      u.passwordHash = adminHash;
    } else if (u.email === 'editor@varinafurniture.in') {
      u.passwordHash = editorHash;
    }
  }
  fullSql += generateInsertStatements('User', users, ['id', 'email', 'passwordHash', 'name', 'phone', 'avatar', 'status', 'department', 'branchId', 'warehouseId', 'roleId', 'createdAt', 'updatedAt']);
  console.log(`✓ Exported ${users.length} Users (SuperAdmin: admin@varinafurniture.in / Admin@123456, Editor: editor@varinafurniture.in / Editor@123456)`);

  // 5. Categories
  const categories = await prisma.category.findMany({ orderBy: { displayOrder: 'asc' } });
  fullSql += generateInsertStatements('Category', categories, ['id', 'name', 'slug', 'description', 'imageUrl', 'parentId', 'displayOrder', 'isActive', 'createdAt', 'updatedAt']);
  console.log(`✓ Exported ${categories.length} Categories`);

  // 6. Warehouses
  const warehouses = await prisma.warehouse.findMany();
  if (warehouses.length > 0) {
    fullSql += generateInsertStatements('Warehouse', warehouses, ['id', 'name', 'code', 'street', 'city', 'state', 'postalCode', 'phone', 'isActive', 'createdAt', 'updatedAt']);
    console.log(`✓ Exported ${warehouses.length} Warehouses`);
  }

  // 7. Products (Matching exact columns in MySQL schema)
  const products = await prisma.product.findMany();
  fullSql += generateInsertStatements('Product', products, [
    'id', 'title', 'slug', 'sku', 'shortDescription', 'description', 'basePrice', 'salePrice',
    'material', 'woodType', 'finish', 'dimensions', 'weightKg', 'assemblyRequired', 'assemblyNotes',
    'warrantyYears', 'careInstructions', 'isCustomizable', 'isFeatured', 'isBestseller', 'isNewArrival',
    'isActive', 'categoryId', 'brandId', 'createdAt', 'updatedAt'
  ]);
  console.log(`✓ Exported ${products.length} Products`);

  // 8. ProductImages
  const productImages = await prisma.productImage.findMany();
  if (productImages.length > 0) {
    fullSql += generateInsertStatements('ProductImage', productImages, ['id', 'productId', 'url', 'altText', 'isPrimary', 'displayOrder', 'createdAt']);
    console.log(`✓ Exported ${productImages.length} Product Images`);
  }

  // 9. ProductVariants
  const productVariants = await prisma.productVariant.findMany();
  if (productVariants.length > 0) {
    fullSql += generateInsertStatements('ProductVariant', productVariants, [
      'id', 'productId', 'sku', 'title', 'size', 'color', 'finish', 'price', 'salePrice', 'stockQuantity', 'imageUrl', 'isActive', 'createdAt', 'updatedAt'
    ]);
    console.log(`✓ Exported ${productVariants.length} Product Variants`);
  }

  // 10. InventoryItems
  const inventoryItems = await prisma.inventoryItem.findMany();
  if (inventoryItems.length > 0) {
    fullSql += generateInsertStatements('InventoryItem', inventoryItems, ['id', 'productId', 'variantId', 'warehouseId', 'quantityAvailable', 'quantityReserved', 'lowStockThreshold', 'createdAt', 'updatedAt']);
    console.log(`✓ Exported ${inventoryItems.length} Inventory Items`);
  }

  // 11. Settings
  const settings = await prisma.setting.findMany();
  if (settings.length > 0) {
    fullSql += generateInsertStatements('Setting', settings, ['id', 'key', 'value', 'category', 'description', 'updatedAt']);
    console.log(`✓ Exported ${settings.length} Settings`);
  }

  // 12. Banners
  const banners = await prisma.banner.findMany();
  if (banners.length > 0) {
    fullSql += generateInsertStatements('Banner', banners, ['id', 'title', 'subtitle', 'ctaText', 'ctaLink', 'imageUrl', 'displayOrder', 'isActive', 'createdAt', 'updatedAt']);
    console.log(`✓ Exported ${banners.length} Banners`);
  }

  // Re-enable Foreign Key Checks
  fullSql += `\nSET FOREIGN_KEY_CHECKS = 1;\n`;
  fullSql += `-- Dump Finished Successfully\n`;

  const outPath = path.resolve(__dirname, '../varina_complete_database.sql');
  fs.writeFileSync(outPath, fullSql, { encoding: 'utf8' });
  console.log(`\n✅ Generated complete SQL database (${(fs.statSync(outPath).size / 1024).toFixed(1)} KB) at:\n   ${outPath}`);

  // Also update deploy-package if it exists
  const deploySqlPath = path.resolve(__dirname, '../deploy-package/varina_complete_database.sql');
  if (fs.existsSync(path.dirname(deploySqlPath))) {
    fs.writeFileSync(deploySqlPath, fullSql, { encoding: 'utf8' });
    console.log(`✅ Synced into deploy-package at:\n   ${deploySqlPath}`);
  }
}

run()
  .catch((e) => {
    console.error('❌ Error generating complete database SQL:', e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
