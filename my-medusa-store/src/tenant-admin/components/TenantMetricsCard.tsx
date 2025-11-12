import { Container, Heading, Text } from "@medusajs/ui"

interface TenantMetricsCardProps {
  title: string
  value: number | string
  subtitle?: string
  icon?: React.ComponentType<{ className?: string }>
  isLoading?: boolean
}

export const TenantMetricsCard = ({
  title,
  value,
  subtitle,
  icon: Icon,
  isLoading = false
}: TenantMetricsCardProps) => {
  return (
    <Container className="flex items-center justify-between p-6 border border-ui-border-base rounded-lg bg-ui-bg-base">
      <div className="flex flex-col space-y-1">
        <Text className="text-ui-fg-subtle text-sm font-medium">
          {title}
        </Text>
        {isLoading ? (
          <div className="h-8 w-16 bg-ui-bg-base-hover animate-pulse rounded" />
        ) : (
          <Heading level="h1" className="text-2xl font-bold">
            {value}
          </Heading>
        )}
        {subtitle && (
          <Text className="text-ui-fg-muted text-xs">
            {subtitle}
          </Text>
        )}
      </div>
      {Icon && (
        <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-ui-bg-base-hover">
          <Icon className="h-6 w-6 text-ui-fg-subtle" />
        </div>
      )}
    </Container>
  )
}