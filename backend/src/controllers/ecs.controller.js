import { getECSResources } from "../services/ecs.service.js";

const getResources = async (req, res) => {
    try {
        const resources = await getECSResources(req.awsClientConfig);
        return res.status(200).json({
            success: true,
            message: "ECS resources fetched successfully",
            data: {
                totals: {
                    clusters: resources.clusters.length,
                    services: resources.services.length,
                    tasks: resources.tasks.length
                },
                ...resources
            }
        });
    } catch (error) {
        console.error("ECS fetch failed:", error.message);
        return res.status(500).json({
            success: false,
            message: "Failed to fetch ECS resources"
        });
    }
};

export { getResources };
