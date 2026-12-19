import { getLambdaFunctions } from "../services/lambda.service.js";

const getFunctions = async (req, res) => {
    try {
        const functions = await getLambdaFunctions(req.awsClientConfig);
        return res.status(200).json({
            success: true,
            message: "Lambda functions fetched successfully",
            data: { total: functions.length, functions }
        });
    } catch (error) {
        console.error("Lambda fetch failed:", error.message);
        return res.status(500).json({
            success: false,
            message: "Failed to fetch Lambda functions"
        });
    }
};

export { getFunctions };
