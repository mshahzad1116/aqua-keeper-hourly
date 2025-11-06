
import { ReactNode } from "react";
import { Header } from "./Header";
import { motion } from "framer-motion";

interface LayoutProps {
  children: ReactNode;
}

export function Layout({ children }: LayoutProps) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-water-50 to-water-100">
      <Header />
      <motion.main 
        className="container mx-auto py-8 px-4 sm:px-6"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        {children}
      </motion.main>
      <footer className="py-6 text-center text-sm text-water-700 mt-10">
        <p>&copy; {new Date().getFullYear()} Water Management System</p>
      </footer>
    </div>
  );
}
