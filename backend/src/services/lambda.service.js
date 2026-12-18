import { GetMetricDataCommand, CloudWatchClient } from "@aws-sdk/client-cloudwatch";
import { LambdaClient, ListFunctionsCommand } from "@aws-sdk/client-lambda";

const region = process.env.AWS_REGION || "ap-south-1";
const credentials = {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY
};

const lambdaClient = new LambdaClient({ region, credentials });
const cloudWatchClient = new CloudWatchClient({ region, credentials });

const getLambdaFunctions = async () => {
    const functions = [];
    let marker;

    do {
        const response = await lambdaClient.send(
            new ListFunctionsCommand({ Marker: marker })
        );
        functions.push(...(response.Functions || []));
        marker = response.NextMarker;
    } while (marker);

    const endTime = new Date();
    const startTime = new Date(endTime.getTime() - 60 * 60 * 1000);
    const invocationCounts = new Map();

    for (let index = 0; index < functions.length; index += 500) {
        const batch = functions.slice(index, index + 500);
        const queries = batch.map((fn, batchIndex) => ({
            Id: `m${batchIndex}`,
            MetricStat: {
                Metric: {
                    Namespace: "AWS/Lambda",
                    MetricName: "Invocations",
                    Dimensions: [{ Name: "FunctionName", Value: fn.FunctionName }]
                },
                Period: 3600,
                Stat: "Sum"
            },
            ReturnData: true
        }));

        const response = await cloudWatchClient.send(
            new GetMetricDataCommand({
                StartTime: startTime,
                EndTime: endTime,
                MetricDataQueries: queries
            })
        );

        for (const result of response.MetricDataResults || []) {
            const batchIndex = Number(result.Id.slice(1));
            const fn = batch[batchIndex];
            if (fn) {
                invocationCounts.set(fn.FunctionName, result.Values?.[0] ?? null);
            }
        }
    }

    return functions.map((fn) => ({
        functionName: fn.FunctionName,
        functionArn: fn.FunctionArn,
        runtime: fn.Runtime,
        handler: fn.Handler,
        description: fn.Description,
        state: fn.State,
        memorySize: fn.MemorySize,
        timeout: fn.Timeout,
        lastModified: fn.LastModified,
        invocationsLastHour: invocationCounts.get(fn.FunctionName) ?? null
    }));
};

export { getLambdaFunctions };
