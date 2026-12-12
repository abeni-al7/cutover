# 3. Plan from the records given, not live DNS

Cutover could query DNS for the current records. It does not, for three reasons. The page would need a server or a DNS-over-HTTPS endpoint, which means sending the names someone is about to change to a third party. A plan is usually written before the change, sometimes against a zone that is not public yet. And the zone file or `dig` output is something the engineer already has open.

So the plan carries the records, the page stays static, and nothing leaves the tab unless the user shares or explains. The reader accepts both zone-file syntax and `dig` output so either can be pasted as is.
