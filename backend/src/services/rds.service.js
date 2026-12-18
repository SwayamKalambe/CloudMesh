import {
    DescribeDBInstancesCommand,
    RDSClient
} from "@aws-sdk/client-rds";

const rdsClient = new RDSClient({
    region: process.env.AWS_REGION || "ap-south-1",
    credentials: {
        accessKeyId: process.env.AWS_ACCESS_KEY_ID,
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY
    }
});

const getRDSInstances = async () => {
    const instances = [];
    let marker;

    do {
        const response = await rdsClient.send(
            new DescribeDBInstancesCommand({ Marker: marker })
        );

        for (const instance of response.DBInstances || []) {
            instances.push({
                instanceId: instance.DBInstanceIdentifier,
                instanceClass: instance.DBInstanceClass,
                engine: instance.Engine,
                engineVersion: instance.EngineVersion,
                status: instance.DBInstanceStatus,
                availabilityZone: instance.AvailabilityZone,
                endpoint: instance.Endpoint?.Address || null,
                port: instance.Endpoint?.Port || null,
                storageType: instance.StorageType,
                allocatedStorage: instance.AllocatedStorage,
                createdAt: instance.InstanceCreateTime
            });
        }

        marker = response.Marker;
    } while (marker);

    return instances;
};

export { getRDSInstances };
