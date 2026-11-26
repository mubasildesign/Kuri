import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

export interface ChoiceOption {
  value: string;
  label: string;
}

interface ChoiceSelectProps {
  value: string;
  onValueChange: (value: string) => void;
  options: ChoiceOption[];
  ariaLabel: string;
  placeholder?: string;
  triggerClassName?: string;
  disabled?: boolean;
}

export function ChoiceSelect({
  value,
  onValueChange,
  options,
  ariaLabel,
  placeholder,
  triggerClassName,
  disabled,
}: ChoiceSelectProps) {
  return (
    <Select value={value} onValueChange={onValueChange} disabled={disabled}>
      <SelectTrigger
        aria-label={ariaLabel}
        className={cn("w-full", triggerClassName)}
      >
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent position="popper">
        <SelectGroup>
          {options.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectGroup>
      </SelectContent>
    </Select>
  );
}
