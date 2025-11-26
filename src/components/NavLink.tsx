import { NavLink as BaseLink, NavLinkProps } from "react-router-dom";
import { forwardRef } from "react";
import { cn } from "@/lib/utils";

interface LinkProps extends NavLinkProps {
  activeClass?: string;
  pendingClass?: string;
}

/**
 * Wrapper around React Router NavLink with simple class merging.
 */
export const NavLink = forwardRef<HTMLAnchorElement, LinkProps>(
  ({ className, activeClass, pendingClass, ...rest }, ref) => {
    return (
      <BaseLink
        ref={ref}
        {...rest}
        className={({ isActive, isPending }) =>
          cn(
            className,
            isActive && activeClass,
            isPending && pendingClass
          )
        }
      />
    );
  }
);

NavLink.displayName = "NavLink";
