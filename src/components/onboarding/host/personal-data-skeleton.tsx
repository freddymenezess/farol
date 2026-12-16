import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"

export function PersonalDataSkeleton() {
  return (
    <Card className="w-full max-w-2xl shadow-none ring-0">
      <div className="flex flex-col gap-(--card-spacing)">
        <CardHeader>
          <CardTitle className="col-span-2 text-xl font-semibold">
            <Skeleton className="h-7 w-2/3" />
          </CardTitle>
          <CardDescription className="col-span-2">
            <Skeleton className="mb-1 h-4 w-full" />
            <Skeleton className="h-4 w-1/3" />
          </CardDescription>
        </CardHeader>

        <CardContent>
          <div className="flex flex-col gap-6">
            <div className="flex flex-col gap-3">
              <Skeleton className="h-4 w-24" />
              <div className="grid grid-cols-1 gap-2 min-[42rem]:grid-cols-3">
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
              </div>
            </div>

            <div className="flex flex-col gap-3">
              <Skeleton className="h-4 w-36" />
              <div className="grid grid-cols-3 gap-2">
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
              </div>
            </div>
          </div>
        </CardContent>

        <CardFooter>
          <Skeleton className="h-10 w-full" />
        </CardFooter>
      </div>
    </Card>
  )
}
