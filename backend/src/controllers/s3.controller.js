import { getS3Buckets } from "../services/s3.service.js";

const getBuckets = async (req, res) => {
    try {
        const buckets = await getS3Buckets(req.awsClientConfig);

        return res.status(200).json({
            success: true,
            message: "S3 buckets fetched successfully",
            data: {
                total: buckets.length,
                buckets
            }
        });
    } catch (error) {
        console.error("S3 bucket fetch failed:", error.message);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch S3 buckets"
        });
    }
};

export { getBuckets };
