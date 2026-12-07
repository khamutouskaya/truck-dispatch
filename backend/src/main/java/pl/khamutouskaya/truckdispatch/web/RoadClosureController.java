package pl.khamutouskaya.truckdispatch.web;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import pl.khamutouskaya.truckdispatch.dto.RoadClosureCreatedResponse;
import pl.khamutouskaya.truckdispatch.dto.RoadClosureRequest;
import pl.khamutouskaya.truckdispatch.dto.RoadClosureResponse;
import pl.khamutouskaya.truckdispatch.service.RoadClosureService;

import java.util.List;

@RestController
@RequestMapping("/api/closures")
@RequiredArgsConstructor
@Tag(name = "Road closures", description = "Temporary full closures of road edges (both directions)")
public class RoadClosureController {

    private final RoadClosureService roadClosureService;

    @GetMapping
    @Operation(summary = "List closures; active=true returns only closures in force now")
    public List<RoadClosureResponse> findAll(@RequestParam(defaultValue = "false") boolean active) {
        return roadClosureService.findAll(active);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Close a road edge in both directions; returns ASSIGNED orders whose planned route uses it "
            + "(404: unknown edge, 409: end not after start)")
    public RoadClosureCreatedResponse create(@Valid @RequestBody RoadClosureRequest request) {
        return roadClosureService.create(request);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Operation(summary = "Remove a closure")
    public void delete(@PathVariable Long id) {
        roadClosureService.delete(id);
    }
}
