import React, { ButtonHTMLAttributes } from 'react';
import { getClassName } from '../../utils';
import css from './Button.module.scss';

export enum ButtonVariant {
  Default = 'default',
  Primary = 'primary',
  Secondary = 'secondary',
  Error = 'error',
}

export enum ButtonSize {
  XS = 'xs',
  S = 's',
  M = 'm',
}

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children?: React.ReactNode;
  variant?: ButtonVariant;
  size?: ButtonSize;
}

const Button: React.FC<ButtonProps> = ({
  children,
  variant = ButtonVariant.Default,
  size = ButtonSize.M,
  className,
  disabled = false,
  type = 'button',
  onClick,
  ...rest
}) => {
  const attrs = {
    button: {
      className: getClassName(
        css.button,
        css[`button--${variant}`],
        css[`button--${size}`],
        className
      ),
      disabled,
      type,
      onClick,
      ...rest,
    },
  };

  return <button {...attrs.button}>{children}</button>;
};

export default Button;
