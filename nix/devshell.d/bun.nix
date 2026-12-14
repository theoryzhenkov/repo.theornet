{ pkgs, theor-project, ... }:
{
  packages = theor-project.lib.toolPackages pkgs [
    "bun"
  ];
}
