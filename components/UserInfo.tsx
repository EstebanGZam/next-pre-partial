"use client";

import { Box, Avatar, Typography } from "@mui/material";
import { User } from "@/services/posts";

interface UserInfoProps {
  user: User;
}

export default function UserInfo({ user }: UserInfoProps) {
  // Genera iniciales para el avatar
  const initials = `${user.first_name[0]}${user.last_name[0]}`.toUpperCase();

  return (
    <Box sx={{ display: "flex", alignItems: "center", gap: 2, mb: 3 }}>
      <Avatar sx={{ bgcolor: "primary.main", width: 56, height: 56 }}>
        {initials}
      </Avatar>
      <Box>
        <Typography variant="h6">
          {user.first_name} {user.last_name}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          @{user.username}
        </Typography>
      </Box>
    </Box>
  );
}
