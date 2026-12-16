import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"

export function EmigrationDataSkeleton() {
  return (
    <Card className="w-full max-w-md gap-6 shadow-none ring-0">
      <CardHeader className="gap-3">
        <CardTitle className="col-span-2 text-xl font-semibold">
          <Skeleton className="h-8 w-2/3" />
        </CardTitle>
        <CardDescription className="col-span-2">
          <Skeleton className="h-4 w-full" />
        </CardDescription>
      </CardHeader>

      <CardContent className="gap-6">
        <div className="flex w-full flex-col gap-3">
          <Skeleton className="h-4 w-24" />
          <div className="grid grid-cols-2 gap-3">
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
          </div>
        </div>
        <div className="flex flex-col gap-3">
          <Skeleton className="h-4 w-24" />
          <div className="grid grid-cols-2 gap-3">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
          </div>
        </div>
        <div className="flex flex-col gap-3">
          <Skeleton className="h-4 w-24" />
          <div className="grid grid-cols-3 gap-2">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
          </div>
        </div>
      </CardContent>

      <CardFooter>
        <Skeleton className="h-10 w-full" />
      </CardFooter>
    </Card>
  )
}
