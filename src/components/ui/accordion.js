import * as React from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "../../lib/utils";

const AccordionContext = React.createContext({ openItems: new Set(), toggleItem: () => {} });

function Accordion({ type = "single", collapsible = true, defaultValue, className, children, ...props }) {
  const [openItems, setOpenItems] = React.useState(() => {
    const s = new Set();
    if (defaultValue) {
      if (Array.isArray(defaultValue)) defaultValue.forEach(v => s.add(v));
      else s.add(defaultValue);
    }
    return s;
  });

  const toggleItem = React.useCallback((value) => {
    setOpenItems(prev => {
      const next = new Set(type === "single" ? [] : prev);
      if (prev.has(value)) {
        if (type !== "single" || collapsible) next.delete(value);
      } else {
        next.add(value);
      }
      return next;
    });
  }, [type, collapsible]);

  return (
    <AccordionContext.Provider value={{ openItems, toggleItem }}>
      <div data-slot="accordion" className={className} {...props}>
        {children}
      </div>
    </AccordionContext.Provider>
  );
}

function AccordionItem({ value, className, children, ...props }) {
  return (
    <div data-slot="accordion-item" className={cn("border-b border-slate-800 last:border-b-0", className)} data-value={value} {...props}>
      {React.Children.map(children, child => React.cloneElement(child, { value }))}
    </div>
  );
}

function AccordionTrigger({ value, className, children, ...props }) {
  const { openItems, toggleItem } = React.useContext(AccordionContext);
  const isOpen = openItems.has(value);

  return (
    <div className="flex">
      <button
        type="button"
        data-slot="accordion-trigger"
        data-state={isOpen ? "open" : "closed"}
        onClick={() => toggleItem(value)}
        className={cn(
          "flex flex-1 items-start justify-between gap-4 rounded-md py-4 text-left text-sm font-medium transition-all outline-none hover:underline focus-visible:ring-2 focus-visible:ring-indigo-500 disabled:pointer-events-none disabled:opacity-50",
          className
        )}
        {...props}
      >
        {children}
        <ChevronDown
          className={cn("text-slate-400 pointer-events-none size-4 shrink-0 translate-y-0.5 transition-transform duration-200", isOpen && "rotate-180")}
        />
      </button>
    </div>
  );
}

function AccordionContent({ value, className, children, ...props }) {
  const { openItems } = React.useContext(AccordionContext);
  const isOpen = openItems.has(value);

  if (!isOpen) return null;

  return (
    <div
      data-slot="accordion-content"
      data-state={isOpen ? "open" : "closed"}
      className={cn("overflow-hidden text-sm animate-in fade-in duration-200", className)}
      {...props}
    >
      <div className="pt-0 pb-4">{children}</div>
    </div>
  );
}

export { Accordion, AccordionItem, AccordionTrigger, AccordionContent };
