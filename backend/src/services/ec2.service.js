
import {
    EC2Client,
    DescribeInstancesCommand
} from "@aws-sdk/client-ec2";
import { getAwsClientConfig } from "../config/awsClientConfig.js";

// Get EC2 instances
const getEC2Instances = async (clientConfig = getAwsClientConfig()) => {
    const ec2Client = new EC2Client(clientConfig);
    const command = new DescribeInstancesCommand({});

    const response = await ec2Client.send(command);

    const instances = [];

    for (const reservation of response.Reservations || []) {
        for (const instance of reservation.Instances || []) {
            instances.push({
                instanceId: instance.InstanceId,
                instanceType: instance.InstanceType,
                state: instance.State?.Name,
                availabilityZone: instance.Placement?.AvailabilityZone,
                publicIp: instance.PublicIpAddress || null,
                privateIp: instance.PrivateIpAddress || null,
                launchTime: instance.LaunchTime
            });
        }
    }

    return instances;
};

export {
    getEC2Instances
};
