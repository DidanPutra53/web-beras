import { cn } from "@/lib/utils";

export default function EmptyState({
  icon = "material-symbols--inventory-2-outline-rounded",
  iconComponent: IconComponent = null,
  title = "Belum ada data",
  description = "Data akan muncul di sini setelah ditambahkan",
  className = "",
  iconWrapperClassName = "",
  iconClassName = "",
  titleClassName = "",
  descriptionClassName = "",
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center py-20 text-center",
        className
      )}
    >
      <div
        className={cn(
          "mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-secondary/10",
          iconWrapperClassName
        )}
      >
        {IconComponent ? (
          <IconComponent className={cn("h-8 w-8 text-secondary", iconClassName)} />
        ) : (
          <span className={cn("iconify h-8 w-8 text-secondary", icon, iconClassName)} />
        )}
      </div>
      <h3
        className={cn(
          "mb-1 text-base font-semibold text-secondary-foreground",
          titleClassName
        )}
      >
        {title}
      </h3>
      <p className={cn("max-w-xs text-sm text-muted-foreground", descriptionClassName)}>
        {description}
      </p>
    </div>
  );
}
