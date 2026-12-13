const express = require("express");
const router = express.Router();
const { requireEditorOrAdmin } = require("../middleware/rbac");
const {
  getCatalog,
  createProcedure,
  updateProcedure,
  deleteProcedure,
  bulkSyncCatalog,
  seedOfficial417,
} = require("../controllers/tthcCatalogController");

router.get("/", getCatalog);
router.post("/", requireEditorOrAdmin, createProcedure);
router.post("/seed-417", requireEditorOrAdmin, seedOfficial417);
router.post("/bulk-sync", requireEditorOrAdmin, bulkSyncCatalog);
router.put("/:code", requireEditorOrAdmin, updateProcedure);
router.delete("/:code", requireEditorOrAdmin, deleteProcedure);

module.exports = router;
