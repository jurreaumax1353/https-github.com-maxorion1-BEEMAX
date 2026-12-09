  const sports = await sportsApi(request, env);
  if (sports) return sports;
