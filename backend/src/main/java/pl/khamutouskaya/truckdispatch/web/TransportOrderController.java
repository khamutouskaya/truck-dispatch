package pl.khamutouskaya.truckdispatch.web;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import pl.khamutouskaya.truckdispatch.domain.OrderStatus;
import pl.khamutouskaya.truckdispatch.domain.RouteMode;
import pl.khamutouskaya.truckdispatch.dto.OrderRouteResponse;
import pl.khamutouskaya.truckdispatch.dto.OrderTrackResponse;
import pl.khamutouskaya.truckdispatch.dto.TollComparisonResponse;
import pl.khamutouskaya.truckdispatch.dto.TransportOrderRequest;
import pl.khamutouskaya.truckdispatch.dto.TransportOrderResponse;
import pl.khamutouskaya.truckdispatch.service.OrderRouteService;
import pl.khamutouskaya.truckdispatch.service.TollComparisonService;
import pl.khamutouskaya.truckdispatch.service.TransportOrderService;

import java.util.List;

@RestController
@RequestMapping("/api/orders")
@RequiredArgsConstructor
@Tag(name = "Transport orders", description = "Orders for cargo transport")
public class TransportOrderController {

    private final TransportOrderService transportOrderService;
    private final OrderRouteService orderRouteService;
    private final TollComparisonService tollComparisonService;

    @GetMapping
    @Operation(summary = "List orders, optionally filtered by status")
    public List<TransportOrderResponse> findAll(@RequestParam(required = false) OrderStatus status) {
        return transportOrderService.findAll(status);
    }

    @GetMapping("/toll-comparison")
    @Operation(summary = "Compare the loading → unloading route with and without toll roads before creating an order "
            + "(reference truck 4.0 m, 14 t + cargo; withoutTolls is null when no free route exists)")
    public TollComparisonResponse compareTolls(@RequestParam long loadingNodeId, @RequestParam long unloadingNodeId,
                                               @RequestParam int cargoWeightKg,
                                               @RequestParam(defaultValue = "SHORTEST") RouteMode routeMode) {
        return tollComparisonService.compare(loadingNodeId, unloadingNodeId, cargoWeightKg, routeMode);
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get order by id")
    public TransportOrderResponse findById(@PathVariable Long id) {
        return transportOrderService.findById(id);
    }

    @GetMapping("/{id}/track")
    @Operation(summary = "GPS track of the order (points in time order; empty before the trip starts)")
    public OrderTrackResponse track(@PathVariable Long id) {
        return transportOrderService.findTrack(id);
    }

    @GetMapping("/{id}/route")
    @Operation(summary = "Planned route edge by edge with learning results and actual execution (after DONE)")
    public OrderRouteResponse route(@PathVariable Long id) {
        return orderRouteService.findRoute(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Create order and run automatic assignment (result: ASSIGNED or NEW, details: GET /{id}/assignment)")
    public TransportOrderResponse create(@Valid @RequestBody TransportOrderRequest request) {
        return transportOrderService.create(request);
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update order (only in status NEW)")
    public TransportOrderResponse update(@PathVariable Long id, @Valid @RequestBody TransportOrderRequest request) {
        return transportOrderService.update(id, request);
    }

    @PatchMapping("/{id}/cancel")
    @Operation(summary = "Cancel order (only NEW or ASSIGNED)")
    public TransportOrderResponse cancel(@PathVariable Long id) {
        return transportOrderService.cancel(id);
    }
}
