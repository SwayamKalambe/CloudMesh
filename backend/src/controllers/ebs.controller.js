import { getEBSVolumes } from "../services/ebs.service.js";

const getVolumes = async (req, res) => {
    try {
        const volumes = await getEBSVolumes(req.awsClientConfig);
        return res.status(200).json({
            success: true,
            message: "EBS volumes fetched successfully",
            data: { total: volumes.length, volumes }
        });
    } catch (error) {
        console.error("EBS fetch failed:", error.message);
        return res.status(500).json({
            success: false,
            message: "Failed to fetch EBS volumes"
        });
    }
};

export { getVolumes };
