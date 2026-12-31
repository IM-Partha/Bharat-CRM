
const bcrypt = require("bcryptjs");
const { findUserByEmail } = require("../models/authModel");
const {
    getOrganizationById,
    updateOrganization,
    getAllOrganizations,
    updateOrganizationStatus,
    createOrganizationWithAdmin,
    updateOrganizationById,
    deleteOrganizationById,
} = require("../models/organizationModel");

// GET OWN ORGANIZATION
const getMyOrganization = async (req, res) => {
    try {
        const organizationId = req.user.organization_id;

        const organization = await getOrganizationById(organizationId);

        if (!organization) {
            return res.status(404).json({
                message: "Organization not found",
            });
        }

        res.status(200).json({
            success: true,
            organization,
        });

    } catch (error) {
        console.error(error.message);

        res.status(500).json({
            message: "Failed to get organization",
        });
    }
};


// UPDATE ORGANIZATION
const editOrganization = async (req, res) => {
    try {
        const organizationId = req.user.organization_id;

        const { name, email, phone } = req.body;

        if (!name || !email) {
            return res.status(400).json({
                message: "Name and email are required",
            });
        }

        const organization = await updateOrganization(
            organizationId,
            name,
            email,
            phone
        );

        if (!organization) {
            return res.status(404).json({
                message: "Organization not found",
            });
        }

        res.status(200).json({
            success: true,
            message: "Organization updated successfully",
            organization,
        });

    } catch (error) {
        console.error(error.message);

        res.status(500).json({
            message: "Failed to update organization",
        });
    }
};


// GET ALL ORGANIZATIONS (SUPER_ADMIN)
const getOrganizations = async (req, res) => {
    try {
        const organizations = await getAllOrganizations();

        res.status(200).json({
            success: true,
            count: organizations.length,
            organizations,
        });

    } catch (error) {
        console.error(error.message);

        res.status(500).json({
            message: "Failed to get organizations",
        });
    }
};


// ACTIVATE / DEACTIVATE ORGANIZATION (SUPER_ADMIN)
const changeOrganizationStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        if (!["ACTIVE", "INACTIVE"].includes(status)) {
            return res.status(400).json({
                message: "Status must be ACTIVE or INACTIVE",
            });
        }

        const organization = await updateOrganizationStatus(id, status);

        if (!organization) {
            return res.status(404).json({
                message: "Organization not found",
            });
        }

        res.status(200).json({
            success: true,
            message: "Organization status updated successfully",
            organization,
        });

    } catch (error) {
        console.error(error.message);

        res.status(500).json({
            message: "Failed to update organization status",
        });
    }
};


// ONBOARD NEW ORGANIZATION (SUPER_ADMIN)
const onboardOrganization = async (req, res) => {
    try {
        const {
            legalName,
            businessCategory,
            businessPhone,
            gstin,
            pan,
            street,
            state,
            city,
            pinCode,
            adminName,
            adminEmail,
        } = req.body;

        if (!legalName || !adminName || !adminEmail) {
            return res.status(400).json({
                message: "Organization Legal Name, Admin Full Name, and Admin Work Email are required",
            });
        }

        const cleanEmail = adminEmail.trim().toLowerCase();
        const existingUser = await findUserByEmail(cleanEmail);
        if (existingUser) {
            return res.status(409).json({
                message: "Admin email already exists",
            });
        }

        const defaultPassword = await bcrypt.hash("Admin@123", 10);

        const result = await createOrganizationWithAdmin(
            {
                legalName: legalName.trim(),
                businessCategory,
                businessPhone,
                gstin,
                pan,
                street,
                state,
                city,
                pinCode,
                adminName: adminName.trim(),
                adminEmail: cleanEmail,
            },
            defaultPassword
        );

        res.status(201).json({
            success: true,
            message: "Organization onboarded successfully",
            ...result,
        });
    } catch (error) {
        console.error(error.message);
        res.status(500).json({
            message: "Failed to onboard organization",
        });
    }
};


// UPDATE ORGANIZATION BY ID (SUPER_ADMIN)
const editOrganizationById = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, email } = req.body;

        if (!name || !email) {
            return res.status(400).json({
                message: "Name and email are required",
            });
        }

        const organization = await updateOrganizationById(id, req.body);

        if (!organization) {
            return res.status(404).json({
                message: "Organization not found",
            });
        }

        res.status(200).json({
            success: true,
            message: "Organization updated successfully",
            organization,
        });
    } catch (error) {
        console.error(error.message);
        res.status(500).json({
            message: "Failed to update organization",
        });
    }
};

// DELETE ORGANIZATION (SUPER_ADMIN)
const deleteOrganization = async (req, res) => {
    try {
        const { id } = req.params;
        const deleted = await deleteOrganizationById(id);

        if (!deleted) {
            return res.status(404).json({
                message: "Organization not found",
            });
        }

        res.status(200).json({
            success: true,
            message: "Organization deleted successfully",
        });
    } catch (error) {
        console.error(error.message);
        res.status(500).json({
            message: "Failed to delete organization",
        });
    }
};

module.exports = {
    getMyOrganization,
    editOrganization,
    getOrganizations,
    changeOrganizationStatus,
    onboardOrganization,
    editOrganizationById,
    deleteOrganization,
};
