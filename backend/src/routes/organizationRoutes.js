
const express = require("express");

const router = express.Router();

const {
    getMyOrganization,
    editOrganization,
    getOrganizations,
    changeOrganizationStatus,
    onboardOrganization,
    editOrganizationById,
    deleteOrganization,
} = require("../controllers/organizationController");

const {
    protect,
    authorize,
} = require("../middleware/authMiddleware");

// Get own organization
router.get(
    "/my-organization",
    protect,
    authorize("ORG_ADMIN"),
    getMyOrganization
);

// Update own organization
router.put(
    "/my-organization",
    protect,
    authorize("ORG_ADMIN"),
    editOrganization
);

// Get all organizations (SUPER_ADMIN)
router.get(
    "/",
    protect,
    authorize("SUPER_ADMIN"),
    getOrganizations
);

// Onboard new organization (SUPER_ADMIN)
router.post(
    "/",
    protect,
    authorize("SUPER_ADMIN"),
    onboardOrganization
);

// Activate / Deactivate organization
router.patch(
    "/:id/status",
    protect,
    authorize("SUPER_ADMIN"),
    changeOrganizationStatus
);

// Update organization by ID (SUPER_ADMIN)
router.put(
    "/:id",
    protect,
    authorize("SUPER_ADMIN"),
    editOrganizationById
);

// Delete organization by ID (SUPER_ADMIN)
router.delete(
    "/:id",
    protect,
    authorize("SUPER_ADMIN"),
    deleteOrganization
);

module.exports = router;
