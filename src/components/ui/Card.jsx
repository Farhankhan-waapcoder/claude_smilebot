import React from 'react';

const Card = ({
  children,
  title,
  subtitle,
  className = '',
  padding = true,
  hover = false,
  border = true,
  shadow = 'md',
  headerAction
}) => {
  const hoverClass = hover ? 'hover:shadow-xl hover:-translate-y-1 transition-all duration-300' : '';
  const paddingClass = padding ? 'p-6' : '';
  const borderClass = border ? 'border border-gray-100' : '';

  const shadowClasses = {
    sm: 'shadow-sm',
    md: 'shadow-md',
    lg: 'shadow-lg',
    xl: 'shadow-xl',
    none: 'shadow-none',
  };

  return (
    <div className={`bg-white rounded-2xl ${shadowClasses[shadow]} ${hoverClass} ${paddingClass} ${borderClass} ${className} fade-in`}>
      {(title || subtitle || headerAction) && (
        <div className="mb-6">
          <div className="flex items-center justify-between">
            <div>
              {title && <h3 className="text-xl font-bold text-gray-900">{title}</h3>}
              {subtitle && <p className="text-sm text-gray-500 mt-1">{subtitle}</p>}
            </div>
            {headerAction && <div>{headerAction}</div>}
          </div>
          {(title || subtitle) && <div className="mt-4 border-b border-gray-100"></div>}
        </div>
      )}
      {children}
    </div>
  );
};

export default Card;
