# 1. The TTL in force before the switch decides the drain

The common mistake in a DNS cutover is to lower the TTL and switch in the same afternoon. A resolver that looked the record up an hour before the lowering cached it with the old TTL, and nothing the zone does afterwards reaches that cache. So the deadline for lowering is the switch time minus the old TTL, and if it is missed the drain is set by the moment of the lowering, not by the new TTL.

Cutover therefore computes each change's drain from the TTL a resolver could have cached at the switch: the later of "lowered at plus the old TTL" and "switch plus the low TTL". It treats wildcards and new names separately, because neither is shortened by lowering TTLs on existing records.
