import type React from "react"
interface FormInputProps extends React.InputHTMLAttributes<HTMLInputElement> {}

export function FormInput({ ...props }: FormInputProps) {
  return (
    <input
      {...props}
      className="w-full px-4 py-2.5 mt-2 border border-slate-700/50 rounded-lg bg-slate-800/50 text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent transition-all placeholder:text-slate-500 backdrop-blur-sm hover:border-slate-600/50"
    />
  )
}
