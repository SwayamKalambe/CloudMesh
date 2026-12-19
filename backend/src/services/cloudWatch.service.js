import {
    CloudWatchClient,
    GetMetricDataCommand,
    GetMetricStatisticsCommand
} from "@aws-sdk/client-cloudwatch";
import { getS3BucketRegion } from "./s3.service.js";
import { getAwsClientConfig } from "../config/awsClientConfig.js";

const getEC2Metrics = async (instanceId, periodSeconds = 300, clientConfig = getAwsClientConfig()) => {
    const cloudWatchClient = new CloudWatchClient(clientConfig);
    const endTime = new Date();
    const startTime = new Date(endTime.getTime() - 60 * 60 * 1000);
    const metricNames = ["CPUUtilization", "NetworkIn", "NetworkOut"];

    const metrics = await Promise.all(
        metricNames.map(async (metricName) => {
            const response = await cloudWatchClient.send(
                new GetMetricStatisticsCommand({
                    Namespace: "AWS/EC2",
                    MetricName: metricName,
                    Dimensions: [
                        {
                            Name: "InstanceId",
                            Value: instanceId
                        }
                    ],
                    StartTime: startTime,
                    EndTime: endTime,
                    Period: periodSeconds,
                    Statistics: ["Average"]
                })
            );

            const dataPoints = (response.Datapoints || [])
                .map((dataPoint) => ({
                    timestamp: dataPoint.Timestamp,
                    average: dataPoint.Average,
                    unit: dataPoint.Unit
                }))
                .sort((left, right) => left.timestamp - right.timestamp);

            return { metricName, dataPoints };
        })
    );

    return {
        instanceId,
        periodSeconds,
        startTime,
        endTime,
        metrics
    };
};

const s3StorageTypes = [
    "StandardStorage",
    "StandardIAStorage",
    "StandardIASizeOverhead",
    "StandardIAObjectOverhead",
    "OneZoneIAStorage",
    "OneZoneIASizeOverhead",
    "GlacierStorage",
    "GlacierObjectOverhead",
    "GlacierS3ObjectOverhead",
    "GlacierStagingStorage",
    "DeepArchiveStorage",
    "DeepArchiveObjectOverhead",
    "DeepArchiveS3ObjectOverhead",
    "DeepArchiveStagingStorage",
    "GlacierInstantRetrievalStorage",
    "GlacierIRSizeOverhead",
    "IntelligentTieringFAStorage",
    "IntelligentTieringIAStorage",
    "IntelligentTieringAIAStorage",
    "IntelligentTieringAAStorage",
    "IntelligentTieringDAAStorage",
    "IntAAObjectOverhead",
    "IntAAS3ObjectOverhead",
    "IntDAAObjectOverhead",
    "IntDAAS3ObjectOverhead",
    "ReducedRedundancyStorage",
    "ExpressOneZoneStorage"
];

const getS3BucketMetrics = async (bucketName, clientConfig = getAwsClientConfig()) => {
    const region = await getS3BucketRegion(bucketName, clientConfig);
    const s3CloudWatchClient = new CloudWatchClient({ ...clientConfig, region });
    const endTime = new Date();
    const startTime = new Date(endTime.getTime() - 7 * 24 * 60 * 60 * 1000);
    const queries = s3StorageTypes.map((storageType, index) => ({
        Id: `size${index}`,
        MetricStat: {
            Metric: {
                Namespace: "AWS/S3",
                MetricName: "BucketSizeBytes",
                Dimensions: [
                    { Name: "BucketName", Value: bucketName },
                    { Name: "StorageType", Value: storageType }
                ]
            },
            Period: 86400,
            Stat: "Average"
        },
        ReturnData: true
    }));
    queries.push({
        Id: "objects",
        MetricStat: {
            Metric: {
                Namespace: "AWS/S3",
                MetricName: "NumberOfObjects",
                Dimensions: [
                    { Name: "BucketName", Value: bucketName },
                    { Name: "StorageType", Value: "AllStorageTypes" }
                ]
            },
            Period: 86400,
            Stat: "Average"
        },
        ReturnData: true
    });

    const response = await s3CloudWatchClient.send(
        new GetMetricDataCommand({
            StartTime: startTime,
            EndTime: endTime,
            MetricDataQueries: queries
        })
    );
    const resultById = new Map(
        (response.MetricDataResults || []).map((result) => [result.Id, result])
    );

    const storageMetrics = s3StorageTypes.map((storageType, index) => {
        const result = resultById.get(`size${index}`);
        return {
            metricName: "BucketSizeBytes",
            storageType,
            dataPoints: (result?.Timestamps || []).map((timestamp, pointIndex) => ({
                timestamp,
                average: result.Values?.[pointIndex],
                unit: "Bytes"
            }))
        };
    });
    const objectResult = resultById.get("objects");

    return {
        bucketName,
        region,
        periodSeconds: 86400,
        startTime,
        endTime,
        metrics: [
            ...storageMetrics,
            {
                metricName: "NumberOfObjects",
                storageType: "AllStorageTypes",
                dataPoints: (objectResult?.Timestamps || []).map((timestamp, pointIndex) => ({
                    timestamp,
                    average: objectResult.Values?.[pointIndex],
                    unit: "Count"
                }))
            }
        ]
    };
};

export { getEC2Metrics, getS3BucketMetrics };
