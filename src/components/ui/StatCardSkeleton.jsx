import React from "react";
import { Card, CardContent, Skeleton, Stack } from "@mui/material";

export default function StatCardSkeleton() {
  return (
    <Card>
      <CardContent>
        <Stack spacing={1}>
          <Skeleton variant="text" width="60%" height={16} />
          <Skeleton variant="text" width="40%" height={36} />
          <Skeleton variant="text" width="70%" height={14} />
        </Stack>
      </CardContent>
    </Card>
  );
}
