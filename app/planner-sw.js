/* Older deployments have no worker at this URL. If a phone reaches a
   lagging host, a failed update leaves the installed worker in control. */
var workerBuild = '2026-12-23.143';
var source = new URL('sw.js', self.location.href);
source.search = self.location.search;
source.searchParams.set('v', workerBuild);
importScripts(source.href);
if (self.BUILD !== workerBuild) throw new Error('Planner worker build mismatch');
